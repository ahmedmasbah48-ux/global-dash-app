import { useEffect, useState } from 'react';
import { KTSVG } from '../../../_metronic/helpers';
import { Link } from 'react-router-dom';
import { DeliveryProps } from '../../helpers/Props';
import { deleteNotify, frCustomeErrorNotify } from '@mbs-dev/react-helpers';
import { apiUrl } from '../../helpers/Helpers';
import useApiRequest from '@mbs-dev/api-request';

const DeliveriesList: React.FC = () => {
  const [deliveries, setDeliveries] = useState<DeliveryProps[]>([]);
  const { apiRequest } = useApiRequest();

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/deliveries.json`,
        method: 'GET',
      });

      setDeliveries(response.data);
    } catch {
      frCustomeErrorNotify();
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const deleteDelivery = async (deliveryId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/deliveries/${deliveryId}`,
        method: 'DELETE',
      });

      if (response.status === 204) {
        deleteNotify('Delivery');
        fetchData();
      }
    } catch {
      frCustomeErrorNotify();
    }
  };

  return (
    <>
      <div className={`card`}>
        <div className='card-header border-0 pt-5'>
          <h3 className='card-title align-items-start flex-column'>
            <span className='card-label fw-bold fs-3 mb-1'>Liste Des livraisons</span>
          </h3>
          <div className='card-toolbar'>
            <Link to='/delivery/add-delivery' className='btn btn-sm btn-light-primary'>
              <KTSVG path='/media/icons/duotune/arrows/arr075.svg' className='svg-icon-2' />
              Nouvelle Livraison
            </Link>
          </div>
        </div>
        <div className='card-body py-3'>
          <div className='table-responsive'>
            <table className='table align-middle gs-0 gy-4'>
              <thead>
                <tr className='fw-bold text-muted bg-light'>
                  <th className='ps-4 min-w-125px rounded-start'>Title</th>
                  <th className='min-w-200px'>Prix livraison</th>
                  <th className='min-w-100px text-end rounded-end pe-5'>Action</th>
                </tr>
              </thead>
              <tbody>
                {deliveries.map((delivery) => {
                  return (
                    <tr key={delivery.id}>
                      <td>
                        <span className='text-dark text-primary d-block mb-1 fs-6'>{delivery.title}</span>
                      </td>
                      <td>
                        <span className='text-info fw-bold text-primary d-block mb-1 fs-6'>{delivery.pricelivery}&euro;</span>
                      </td>
                      <td className='text-end'>
                        <Link to={`/delivery/update-delivery/${delivery.id}`} className='btn btn-icon btn-light-primary btn-sm me-3'>
                          <i className='bi bi-pen-fill fs-4'></i>
                        </Link>
                        <button onClick={() => deleteDelivery(delivery.id)} className='btn btn-icon btn-light-danger btn-sm'>
                          <i className='bi bi-trash-fill fs-4'></i>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default DeliveriesList;
