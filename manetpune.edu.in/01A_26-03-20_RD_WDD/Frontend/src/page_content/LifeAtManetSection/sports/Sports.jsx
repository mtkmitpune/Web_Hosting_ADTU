import React from "react";
import "../../page_content.css";

const Sports = () => {
  return (
    <div>
      <h1 className="title">Sports</h1>
      <hr />
      <div className="page-content-container">
        <div className="table-responsive">
          <table className="page-content-table" style={{width:"90%"}}>
            <tr>
              <th>Sr. No.</th>
              <th>Student Name</th>
              <th>Branch</th>
              <th>Game Of Participation</th>
              <th>Achievements</th>
            </tr>
            <tr>
              <td>1</td>
              <td>Ayush Shetty</td>
              <td>B. Tech. Marine Engineering</td>
              <td className="vertical-cell">
                Volleyball (9-10th Oct 2023)
                <br />
                Athletics (10th Oct 2023)
              </td>
              <td>Gold</td>
            </tr>
            <tr>
              <td>2</td>
              <td>Sanket Sawant</td>
              <td>B. Tech. Marine Engineering</td>
              <td className="vertical-cell">
                Kabaddi (19-20th Oct 2023)
                <br />
                Kho Kho (23-25th Oct 2023)
              </td>
              <td className="vertical-cell">
                Gold
                <br />
                Silver
              </td>
            </tr>
            <tr>
              <td>3</td>
              <td>Arup Paul</td>
              <td>B. Tech. Marine Engineering</td>
              <td className="vertical-cell">
                Water Polo (18 Sep 2023)
                <br />
                Swimming (20-21 Sep 2023)
                <br />
                Boxing (25-26 Sep 2023)
              </td>
              <td>Gold</td>
            </tr>
            <tr>
              <td>4</td>
              <td>Darshan Pingale</td>
              <td>B. Tech. Marine Engineering</td>
              <td>Football (11,12-13th Oct 2023)</td>
              <td>Gold</td>
            </tr>
            <tr>
              <td>5</td>
              <td>Saarthak Seth</td>
              <td>B. Tech. Marine Engineering</td>
              <td className="vertical-cell">
                Boxing (25-26 Sep 2023)
                <br />
                Basketball (3-5th Oct 2023)
              </td>
              <td>Gold</td>
            </tr>
            <tr>
              <td>6</td>
              <td>Vishakh Nandakumar</td>
              <td>B. Sc. Nautical Science</td>
              <td className="vertical-cell">
                Athletics (10th Oct 2023)
                <br />
                Football (11,12-13th Oct 2023)
              </td>
              <td>Gold</td>
            </tr>
            <tr>
              <td>7</td>
              <td>Dhruve Kanakhara</td>
              <td>B. Sc. Nautical Science</td>
              <td>Tennis (27-30 Sep 2023)</td>
              <td>Silver</td>
            </tr>
            <tr>
              <td>8</td>
              <td>Asmit Jha</td>
              <td>B. Sc. Nautical Science</td>
              <td className="vertical-cell">
                Boxing (25-26 Sep 2023)
                <br />
                Cricket (16-17th Oct 2023)
                <br />
                Kabaddi (19-20th Oct 2023)
                <br />
                Kho Kho (23-25th Oct 2023)
              </td>
              <td>Gold</td>
            </tr>
            <tr>
              <td>9</td>
              <td>Samiksha Moze</td>
              <td>B. Sc. Nautical Science</td>
              <td>Kho Kho (23-25th Oct 2023)</td>
              <td>Gold</td>
            </tr>
            <tr>
              <td>10</td>
              <td>Aryan Kalsekar</td>
              <td>B. Sc. Nautical Science</td>
              <td>Football (11,12-13th Oct 2023)</td>
              <td>Gold</td>
            </tr>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Sports;
